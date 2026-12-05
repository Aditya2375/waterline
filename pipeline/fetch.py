"""Fetch SPY and AGG daily adjusted closes (dividends reinvested) from Yahoo's chart endpoint."""
import json, time, urllib.request
from datetime import datetime, timezone
from pathlib import Path
OUT = Path(__file__).resolve().parents[1] / "docs" / "data" / "prices.json"
def get(sym):
    u = f"https://query1.finance.yahoo.com/v8/finance/chart/{sym}?period1=1060000000&period2={int(time.time())}&interval=1d"
    r = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30))["chart"]["result"][0]
    ad = r["indicators"]["adjclose"][0]["adjclose"]
    return {datetime.fromtimestamp(t, timezone.utc).strftime("%Y-%m-%d"): a for t, a in zip(r["timestamp"], ad) if a}
spy, agg = get("SPY"), get("AGG")
days = sorted(set(spy) & set(agg))
OUT.write_text(json.dumps({"source": "Yahoo Finance chart endpoint, adjusted close (dividends reinvested)", "fetched": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
  "dates": days, "SPY": [round(spy[d], 4) for d in days], "AGG": [round(agg[d], 4) for d in days]}, separators=(",", ":")))
print(len(days), days[0], days[-1])
