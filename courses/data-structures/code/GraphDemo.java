/** Builds an undirected and a directed graph and prints their neighbour lists. */
public class GraphDemo {

    static void print(Graph<String> graph) {
        for (String vertex : graph.vertices()) {
            StringBuilder line = new StringBuilder(vertex + " ->");
            for (Graph.Edge<String> edge : graph.edgesFrom(vertex)) {
                line.append(" ").append(edge.to());
            }
            System.out.println(line);
        }
        System.out.println(graph.vertexCount() + " vertices, "
                + graph.edgeCount() + " edges");
    }

    public static void main(String[] args) {
        Graph<String> friends = new Graph<>(false);     // friendship goes both ways
        friends.addEdge("Amal", "Basel");
        friends.addEdge("Amal", "Dana");
        friends.addEdge("Basel", "Hadi");
        friends.addEdge("Dana", "Hadi");
        friends.addEdge("Dana", "Lina");
        friends.addEdge("Hadi", "Omar");
        friends.addEdge("Lina", "Omar");
        friends.addEdge("Rami", "Sami");
        print(friends);
        System.out.println("Hadi and Dana: " + friends.hasEdge("Hadi", "Dana"));
        System.out.println("Amal and Omar: " + friends.hasEdge("Amal", "Omar"));
        System.out.println("again: " + friends.addEdge("Dana", "Amal"));

        Graph<String> courses = new Graph<>(true);      // an arrow: needed before
        courses.addEdge("CS1", "CS2");
        courses.addEdge("CS2", "DS");
        courses.addEdge("Discrete", "DS");
        courses.addEdge("DS", "Algorithms");
        print(courses);
        System.out.println("CS1 to CS2: " + courses.hasEdge("CS1", "CS2")
                + ", back: " + courses.hasEdge("CS2", "CS1"));
    }
}
