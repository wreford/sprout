-- Views: what a page's draw gives back. Each is a cell with a tag (and its kids as parts); the tab turns it into the
-- page's elements, and sends back the `on` of whatever is pressed or typed into, as the page's next event.
column : [kids | [tag : "column"] .. kids]
row : [kids | [tag : "row"] .. kids]
split : [kids | [tag : "split"] .. kids]                       -- side by side on a wide screen; one at a time on a phone
pane : [n kids | [tag : "pane", name : n] .. kids]
heading : [t | [tag : "heading", text : t]]
para : [t | [tag : "para", text : t]]                          -- prose: a blank line starts a paragraph
label : [t | [tag : "label", text : t]]
chip : [t | [tag : "chip", text : t]]
button : [t on | [tag : "button", text : t, on : on]]
code-edit : [c | [tag : "code-edit"] .. c]                     -- text, key, on, values, errors: code you type into
code-view : [c | [tag : "code-view"] .. c]                     -- text, line, values: code shown in colour
frame : [on v | [tag : "frame", on : on, v]]                   -- another page's view: its events come back inside on
nothing : [tag : "nothing"]
