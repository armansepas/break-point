from statistics import linear_regression

# Four synthetic training trips. Two later trips are reserved for evaluation.
slope, intercept = linear_regression([1, 2, 3, 4], [14, 18, 22, 26])


def predict(distance_km):
    return round(intercept + slope * distance_km, 1)


def score():
    later = [(2, 20), (4, 27)]
    return {
        "model_error_minutes": sum(abs(predict(x) - y) for x, y in later) / len(later),
        "baseline_error_minutes": sum(abs(20 - y) for x, y in later) / len(later),
    }
