#note : "Benchmark 2, a flanged pipe spool: one outline turned round Z, and a bolt circle through each flange."
bore : 50
wall : 7
flange : 110
thick : 24
long : 400
bolts : 12
bolt-circle : 90
bolt-hole : 18

outer : (bore + wall)
far : (long - thick)
body : revolve [[bore, 0], [flange, 0], [flange, thick], [outer, thick], [outer, far], [flange, far], [flange, long], [bore, long]]
drill : at [cylinder [bolt-hole / 2, thick + 2], [bolt-circle, 0, -1]]
model : subtract [body, row [ring [drill, bolts], 2, [0, 0, far]]]
