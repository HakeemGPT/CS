import java.util.Map;

/** Walks through the class of eight students from Lesson 12.1. */
public class GraphWalksDemo {
    public static void main(String[] args) {
        Graph<String> friends = new Graph<>(false);
        friends.addEdge("Amal", "Basel");
        friends.addEdge("Amal", "Dana");
        friends.addEdge("Basel", "Hadi");
        friends.addEdge("Dana", "Hadi");
        friends.addEdge("Dana", "Lina");
        friends.addEdge("Hadi", "Omar");
        friends.addEdge("Lina", "Omar");
        friends.addEdge("Rami", "Sami");

        Map<String, String> cameFrom = GraphWalks.breadthFirst(friends, "Amal");
        System.out.println("Breadth-first: " + cameFrom.keySet());
        System.out.println("Depth-first:   " + GraphWalks.depthFirst(friends, "Amal"));
        System.out.println("Path to Omar:  " + GraphWalks.pathTo(cameFrom, "Omar"));
        System.out.println("Path to Rami:  " + GraphWalks.pathTo(cameFrom, "Rami"));
        System.out.println("Components:    " + GraphWalks.components(friends));
    }
}
