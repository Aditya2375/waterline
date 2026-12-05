# Waterline

**Live: https://aditya2375.github.io/waterline/**

Replay a 60/40 SPY/AGG portfolio (bought on day one, never rebalanced) through Oct 2007 to Mar 2009 and calendar 2020, or any window you choose. Shows total return, worst drawdown with peak, trough and recovery dates, final drawdown, and an underwater chart.

## Check it
`100, 120, 90, 108` gives total +8%, worst drawdown -25%, final drawdown -10%. This is a unit test (`tests/test_dd.py`) and is run live on the page. The JS and `pipeline/dd.py` implement the same definitions.

## Data
Daily adjusted closes (distributions reinvested) from Yahoo Finance's chart endpoint, via `pipeline/fetch.py`. End-of-day only; intraday lows are not shown. No fees or taxes. Not a forecast or advice.

Reference results with the shipped data: 2007-10-01 to 2009-03-31: total -24.3%, max drawdown -30.3% (peak 2007-10-09, trough 2009-03-09, not recovered, final -25.0%). 2020: total +13.2%, max drawdown -20.9% (peak 2020-02-19, trough 2020-03-23, recovered 2020-07-20).

Static site in `docs/`. MIT OR Apache-2.0.
