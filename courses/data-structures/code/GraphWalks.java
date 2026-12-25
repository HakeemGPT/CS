import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;

/** Two ways to visit everything that can be reached in a graph, and what they are good for. */
public class GraphWalks {

    /** Visits all vertices that can be reached from start, the nearest first.
        Returns a map from each of them to the vertex from which it was found;
        start itself is mapped to null. The keys are in the order of the visit. */
    public static <T> Map<T, T> breadthFirst(Graph<T> graph, T start) {
        Map<T, T> cameFrom = new LinkedHashMap<>();     // its keys are the marked vertices
        Queue<T> waiting = new ArrayDeque<>();
        cameFrom.put(start, null);
        waiting.add(start);
        while (!waiting.isEmpty()) {
            T current = waiting.remove();
            for (Graph.Edge<T> edge : graph.edgesFrom(current)) {
                T next = edge.to();
                if (!cameFrom.containsKey(next)) {
                    cameFrom.put(next, current);        // mark it now, before it waits
                    waiting.add(next);
                }
            }
        }
        return cameFrom;
    }

    /** Follows the map of a walk back from goal to its start. Returns the path from
        start to goal, or an empty list if goal was not reached. */
    public static <T> List<T> pathTo(Map<T, T> cameFrom, T goal) {
        List<T> path = new ArrayList<>();
        if (!cameFrom.containsKey(goal)) {
            return path;
        }
        for (T vertex = goal; vertex != null; vertex = cameFrom.get(vertex)) {
            path.add(vertex);
        }
        Collections.reverse(path);
        return path;
    }

    /** Visits all vertices that can be reached from start, going as deep as possible
        before turning back. Returns them in the order of the visit. */
    public static <T> Set<T> depthFirst(Graph<T> graph, T start) {
        Set<T> visited = new LinkedHashSet<>();
        visit(graph, start, visited);
        return visited;
    }

    private static <T> void visit(Graph<T> graph, T vertex, Set<T> visited) {
        visited.add(vertex);
        for (Graph.Edge<T> edge : graph.edgesFrom(vertex)) {
            if (!visited.contains(edge.to())) {
                visit(graph, edge.to(), visited);
            }
        }
    }

    /** Returns the connected components of an undirected graph. */
    public static <T> List<Set<T>> components(Graph<T> graph) {
        List<Set<T>> found = new ArrayList<>();
        Set<T> visited = new HashSet<>();
        for (T vertex : graph.vertices()) {
            if (!visited.contains(vertex)) {            // a piece we have not seen yet
                Set<T> piece = depthFirst(graph, vertex);
                found.add(piece);
                visited.addAll(piece);
            }
        }
        return found;
    }
}
