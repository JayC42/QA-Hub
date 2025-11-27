from graphviz import Digraph

# Create a flowchart for the Balanced Model
dot = Digraph(comment="Fruit Merge - Balanced Model Flow", format="png")

# Nodes
dot.node("A", "Player Reaches Level 30\n(or next +20 levels)", shape="box")
dot.node("B", "Daily/Weekly Event Challenge\n(e.g., merge goal, score target)", shape="box")
dot.node("C", "Challenge Completed?", shape="diamond")
dot.node("D", "Award 1 Key", shape="box")
dot.node("E", "Cooldown Check\n(1 key per 3 days)", shape="diamond")
dot.node("F", "Player Spends\n1 Key + 5000 Coins", shape="box")
dot.node("G", "Award 1 Special Coin", shape="box")
dot.node("H", "Monthly Limit Check\n(6 coins/month)", shape="diamond")
dot.node("I", "Coin Transfer to External Platform\n(Verified Account Only)", shape="box")
dot.node("J", "Wait until Next Eligible Level or Cooldown", shape="box")

# Edges
dot.edge("A", "B")
dot.edge("B", "C")
dot.edge("C", "D", label="Yes")
dot.edge("C", "J", label="No")
dot.edge("D", "E")
dot.edge("E", "F", label="Pass")
dot.edge("E", "J", label="Fail")
dot.edge("F", "H")
dot.edge("H", "G", label="Pass")
dot.edge("H", "J", label="Fail")
dot.edge("G", "I")

# Render the flowchart
file_path = 'fruit_merge_balanced_flow'
dot.render(file_path, cleanup=True)

file_path + ".png"
