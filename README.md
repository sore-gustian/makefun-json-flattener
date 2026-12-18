# Trie-Indexed Dotted CSV

A Node program that flattens nested JSON objects into dotted-column
CSV, remembering every key path it has already seen.

Entry for the make.fun bounty: https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/sore-gustian/makefun-json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/sore-gustian/makefun-json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Run `node main.ts`; it reads the one file in `/input` and writes the
matching `.out` file in `/output`, header first, rows in input order,
columns sorted in JavaScript's default string order.

Rows in a real export repeat the same shape thousands of times, so
rebuilding strings like `user.address.city` for every row is waste.
A small trie of key paths caches each column id the first time a
path appears; after that, flattening is just walking objects and
pushing ids and cell text into flat arrays. The fiddly rules still
hold: a null field names its column but prints empty, arrays stay
compact JSON, a key that already contains a dot lands in the same
column as the nested path, and quoting happens only where a comma,
quote, line feed or carriage return demands it.
