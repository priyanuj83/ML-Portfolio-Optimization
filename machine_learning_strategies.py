import numpy as np
import pandas as pd
import yfinance as yf
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_squared_error
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer


def download_stock_data(tickers, start_date, end_date):
    """
    Downloads data for a list of stock ticker strings
    :param list tickers: list of stock tickers to gather data for
    :param str start_date: start date for download in form 'YYYY-MM-DD'
    :param str end_date: end date for download in form 'YYYY-MM-DD'
    :return: pandas Series with close prices
    """
    data = yf.download(tickers, start=start_date, end=end_date, progress=False, auto_adjust=True)
    close = data['Close']
    if isinstance(close, pd.DataFrame):
        close = close.squeeze()
    close.name = 'Close'
    return close


def create_additional_features(stock_data, benchmark_data=None):
    """
    Creates additional features for the stock data, such as moving averages
    :param stock_data: Dataset to create features for
    :return: pandas Dataframe with columns for moving averages
    """
    if isinstance(stock_data, pd.Series):
        df = stock_data.to_frame(name='Close')
    else:
        df = pd.DataFrame(stock_data)
    close = df['Close']
    daily_returns = close.pct_change()

    df['return_1d'] = daily_returns
    df['momentum_5d'] = close.pct_change(5)
    df['momentum_21d'] = close.pct_change(21)
    df['momentum_63d'] = close.pct_change(63)
    df['volatility_21d'] = daily_returns.rolling(window=21).std()
    df['volatility_63d'] = daily_returns.rolling(window=63).std()
    df['ma_gap_21d'] = (close / close.rolling(window=21).mean()) - 1
    df['ma_gap_63d'] = (close / close.rolling(window=63).mean()) - 1
    df['drawdown_63d'] = (close / close.rolling(window=63).max()) - 1

    if benchmark_data is not None:
        benchmark = benchmark_data.reindex(df.index).ffill()
        benchmark_returns = benchmark.pct_change()
        covariance = daily_returns.rolling(window=63).cov(benchmark_returns)
        benchmark_variance = benchmark_returns.rolling(window=63).var()
        df['beta_63d'] = covariance / benchmark_variance.replace(0, np.nan)

    return df


def create_forward_return_dataset(stock_data, horizon_days=21, benchmark_data=None):
    """
    Creates a supervised learning dataset where the target is a forward return.
    :param stock_data: pandas Series or DataFrame with Close prices
    :param int horizon_days: forward return horizon in trading days
    :param benchmark_data: optional benchmark close-price series
    :return: tuple (X, y, feature_columns, latest_features)
    """
    features = create_additional_features(stock_data, benchmark_data=benchmark_data)
    features['future_return'] = features['Close'].shift(-horizon_days) / features['Close'] - 1
    features = features.replace([np.inf, -np.inf], np.nan)
    feature_columns = [col for col in features.columns if col not in ('Close', 'future_return')]
    latest_features = features[feature_columns].iloc[[-1]]
    model_data = features[feature_columns + ['future_return']].dropna()
    return (
        model_data[feature_columns].values,
        model_data['future_return'].values,
        feature_columns,
        latest_features,
    )


def prepare_data_for_ml(stock_data, lag_days=5):
    """
    Prepares the data for machine learning by creating lagged features
    :param stock_data: pandas Series or DataFrame
    :param lag_days: the number of days to lag the feature
    :return: pandas DataFrame with the original data and additional columns for each lagged feature
    """
    if isinstance(stock_data, pd.Series):
        df = stock_data.to_frame(name='Close')
    else:
        df = stock_data.copy()

    target_column = 'Close' if 'Close' in df.columns else df.columns[0]

    # Create lagged features based on the target column
    for i in range(1, lag_days + 1):
        df[f'lag_{i}'] = df[target_column].shift(i)

    df.dropna(inplace=True)
    return df


def train_model(model, X_train, y_train):
    """
    Trains the given model
    :param model: model to train
    :param X_train: features to train the model off of
    :param y_train: target values corresponding to X_train
    :return: trained model
    """
    model.fit(X_train, y_train)
    return model


def get_model_confidence(model, X_test, y_test):
    """
    Calculates the confidence in the model based on its performance.
    :param model: Trained machine learning model.
    :param DataFrame X_test: Test features.
    :param Series y_test: True values for the test set.
    :return: A confidence score for the model.
    """
    # Using the model's R-squared value as confidence
    r_squared = model.score(X_test, y_test)
    return r_squared


def walk_forward_validate(X, y, model, n_splits=5):
    """
    Expanding-window walk-forward validation for time series data.
    Trains on [0..t], tests on [t..t+step], then expands the training window forward.
    Imputer and scaler are fit only on training data each fold to prevent leakage.
    :param ndarray X: feature matrix (chronologically ordered)
    :param ndarray y: target vector (chronologically ordered)
    :param model: a scikit-learn estimator instance (will be cloned per fold)
    :param int n_splits: number of forward test windows
    :return: dict with rmse, r_squared, fold_scores, predictions, actuals
    """
    from sklearn.base import clone

    n = len(X)
    step = n // (n_splits + 1)
    min_train_size = step

    predictions = []
    actuals = []
    scores = []

    for i in range(n_splits):
        train_end = min_train_size + i * step
        test_end = min(train_end + step, n)

        X_train, y_train = X[:train_end], y[:train_end]
        X_test, y_test = X[train_end:test_end], y[train_end:test_end]

        if len(X_test) == 0:
            break

        imputer = SimpleImputer(strategy='mean')
        X_train_imp = imputer.fit_transform(X_train)
        X_test_imp = imputer.transform(X_test)

        scaler = StandardScaler()
        X_train_sc = scaler.fit_transform(X_train_imp)
        X_test_sc = scaler.transform(X_test_imp)

        fold_model = clone(model)
        fold_model.fit(X_train_sc, y_train)

        fold_preds = fold_model.predict(X_test_sc)
        fold_r2 = fold_model.score(X_test_sc, y_test)

        predictions.extend(fold_preds)
        actuals.extend(y_test)
        scores.append(fold_r2)

    overall_rmse = np.sqrt(mean_squared_error(actuals, predictions))
    mean_r_squared = float(np.mean(scores))

    return {
        'rmse': overall_rmse,
        'r_squared': mean_r_squared,
        'fold_scores': scores,
        'predictions': predictions,
        'actuals': actuals,
    }


def select_best_model(X, y, n_splits=5):
    """
    Compares Random Forest and Gradient Boosting via
    walk-forward validation and selects the model with the lowest RMSE.
    :param ndarray X: feature matrix (chronologically ordered)
    :param ndarray y: target vector (chronologically ordered)
    :param int n_splits: number of walk-forward splits
    :return: tuple (best_model_name, results_dict) where results_dict maps
             each model name to its walk-forward metrics
    """
    candidates = {
        'Random Forest': RandomForestRegressor(n_estimators=100, random_state=42),
        'Gradient Boosting': GradientBoostingRegressor(n_estimators=100, random_state=42),
    }

    results = {}
    for name, model in candidates.items():
        results[name] = walk_forward_validate(X, y, model, n_splits=n_splits)

    best_name = min(results, key=lambda k: results[k]['rmse'])
    return best_name, results


def predict_future_returns(model, stock_data):
    """
    Predicts future returns using the provided model and stock data.
    :param model: Trained machine learning model.
    :param stock_data: Data used for prediction (DataFrame or NumPy array).
    :return: Predicted future return.
    """
    # Check if stock_data is a DataFrame and prepare it if so
    if isinstance(stock_data, pd.DataFrame):
        prepared_data = prepare_data_for_ml(stock_data)
        features = prepared_data.drop('Close', axis=1)
    else:
        # If stock_data is already a NumPy array, use it directly
        features = stock_data

    # Standardize features (if required by your model)
    scaler = StandardScaler()
    features_scaled = scaler.fit_transform(features)

    # Predict using the model
    predictions = model.predict(features_scaled)

    # Here, you might want to aggregate the predictions in a specific way.
    # For simplicity, let's return the last prediction
    return predictions[-1]


def generate_investor_views(ticker, start_date, end_date, n_splits=5, horizon_days=21, benchmark_ticker='SPY'):
    """
    Generates future stock return predictions and model confidence for a given
    stock ticker. Uses walk-forward validation to select the best model among
    Linear Regression, Random Forest, and Gradient Boosting, then retrains the
    winner on the full dataset for final prediction.
    :param str ticker: ticker to generate investor views for
    :param start_date: start date for training in form 'YYYY-MM-DD'
    :param end_date: end date for training in form 'YYYY-MM-DD'
    :param int n_splits: number of walk-forward validation splits
    :return: tuple (predicted_return, confidence, best_model_name, all_results)
    """
    stock_data = download_stock_data(ticker, start_date, end_date)
    benchmark_data = None
    if benchmark_ticker:
        try:
            benchmark_data = download_stock_data(benchmark_ticker, start_date, end_date)
        except Exception:
            benchmark_data = None

    X, y, feature_columns, latest_features = create_forward_return_dataset(
        stock_data,
        horizon_days=horizon_days,
        benchmark_data=benchmark_data,
    )

    best_model_name, all_results = select_best_model(X, y, n_splits=n_splits)

    if best_model_name == 'Random Forest':
        final_model = RandomForestRegressor(n_estimators=100, random_state=42)
    elif best_model_name == 'Gradient Boosting':
        final_model = GradientBoostingRegressor(n_estimators=100, random_state=42)
    else:
        final_model = GradientBoostingRegressor(n_estimators=100, random_state=42)

    imputer = SimpleImputer(strategy='mean')
    X_clean = imputer.fit_transform(X)
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_clean)

    final_model.fit(X_scaled, y)

    latest_clean = imputer.transform(latest_features[feature_columns].values)
    latest_scaled = scaler.transform(latest_clean)
    predicted_return = float(final_model.predict(latest_scaled)[0])

    r_squared = all_results[best_model_name]['r_squared']
    confidence = float(np.clip(max(r_squared, 0.0), 0.05, 0.95))

    return predicted_return, confidence, best_model_name, all_results
