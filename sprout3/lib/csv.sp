-- csv: tables in text, one row a line and commas between the values. The first line names the columns.
-- Values that look like numbers become numbers. A value in double quotes can hold commas, and "" inside it is one
-- quote, as spreadsheets write them. (A value can't run over more than one line.)

-- one value from text: a number if it looks like one
cell-value : [t | t trim number else [t trim]]

-- one line's values: split at the commas outside quotes, with the quotes taken off
-- e.g. csv fields "Ada,\"Lovelace, Countess\",36" → [Ada, Lovelace, Countess, 36]
fields : [line |
  done : line chars fold [[parts : [], now : "", quoted : false, closed : false], [s c |
    s quoted [
      c = "\"" [s with [quoted : false, closed : true]] else [s with [now : s now .. c]]
    ] else [
      cond [
        c = "\"", s with [quoted : true, now : s closed [s now .. "\""] else [s now], closed : false]
        c = ",", s with [parts : s parts .. [s now], now : "", closed : false]
        any, s with [now : s now .. c, closed : false]
      ]
    ]
  ]]
  done parts .. [done now]
]

-- the rows as records, named by the first line
-- e.g. csv read "name,age\nAda,36\nAlan,41" → [[name : Ada, age : 36], [name : Alan, age : 41]]
-- e.g. csv read "name,note\nAda,\"first, and \"\"best\"\"\"" → [[name : Ada, note : first, and "best"]]
read : [csv-text |
  rows : csv-text trim lines keep [l | l trim length > 0] collect [l | fields l]
  names : rows first collect [n | n trim]
  rows rest collect [row | names zip row fold [[], [r [name, value] | r set-in [name, cell-value value]]]]
]

-- one value as CSV writes it: in quotes when it holds a comma, a quote or a line break, with its quotes doubled
-- e.g. csv quoted "a, \"b\"" → "a, ""b"""
quoted : [value |
  t : value str
  (t has ",") or (t has "\"") or (t has "\n") ["\"" .. (t split "\"" join "\"\"") .. "\""] else [t]
]

-- records as text, a line per record, with the first record's fields as the columns
-- e.g. csv write [[name : "Ada", age : 36], [name : "Alan", age : 41]] → name,age\nAda,36\nAlan,41
-- e.g. csv write [[name : "Lovelace, Ada", age : 36]] → name,age\n"Lovelace, Ada",36
write : [records |
  names : records first keys
  ([names collect [n | quoted n] join ","] .. (records collect [r | names collect [n | quoted (r get-in n)] join ","])) join "\n"
]
