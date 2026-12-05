"""Reference drawdown + 60/40 maths. The page's JS must agree with this."""
def drawdown(vals):
    """-> dict(max_dd, peak_i, trough_i, recovery_i or None, final_dd, total)"""
    peak = 0; best = 0.0; bp = bt = 0
    for i, v in enumerate(vals):
        if v > vals[peak]: peak = i
        dd = v / vals[peak] - 1
        if dd < best: best, bp, bt = dd, peak, i
    rec = next((i for i in range(bt + 1, len(vals)) if vals[i] >= vals[bp]), None) if best < 0 else None
    return {"max_dd": best, "peak_i": bp, "trough_i": bt, "recovery_i": rec,
            "final_dd": vals[-1] / max(vals) - 1, "total": vals[-1] / vals[0] - 1}
def blend(spy, agg, w=0.6):
    return [w * s / spy[0] + (1 - w) * a / agg[0] for s, a in zip(spy, agg)]   # buy and hold, no rebalancing
