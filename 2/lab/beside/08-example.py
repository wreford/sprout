def risk_chance(likelihood):
    """A risk's likelihood (1 to 5, as CORE's risks give it) as its chance in a run: the middle of each fifth (1.0's forecast).

    >>> risk_chance(3)
    0.5
    """
    return {1: 0.1, 2: 0.3, 3: 0.5, 4: 0.7, 5: 0.9}.get(likelihood, 0)


if __name__ == "__main__":
    print(risk_chance(4))
