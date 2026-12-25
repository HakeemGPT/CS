import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** A graph stored as lists of neighbours. An edge joins two different vertices,
    and there is at most one edge from one vertex to another. */
public class Graph<T> {

    /** One entry in a list of neighbours: where the edge leads, and its weight. */
    public static class Edge<T> {
        private final T to;
        private final int weight;

        private Edge(T to, int weight) {
            this.to = to;
            this.weight = weight;
        }

        public T to() {
            return to;
        }

        public int weight() {
            return weight;
        }
    }

    private final Map<T, List<Edge<T>>> lists = new LinkedHashMap<>();
    private final boolean directed;
    private int edgeCount = 0;

    /** Makes an empty graph. In a directed graph every edge can be used one way only. */
    public Graph(boolean directed) {
        this.directed = directed;
    }

    /** Adds a vertex without any edges. Returns false if it is already there. */
    public boolean addVertex(T vertex) {
        if (lists.containsKey(vertex)) {
            return false;
        }
        lists.put(vertex, new ArrayList<>());
        return true;
    }

    /** Adds an edge of weight 1. */
    public boolean addEdge(T from, T to) {
        return addEdge(from, to, 1);
    }

    /** Adds an edge, and its two vertices if they are new.
        Returns false and changes nothing if this edge is already there. */
    public boolean addEdge(T from, T to, int weight) {
        if (from.equals(to)) {
            throw new IllegalArgumentException("an edge needs two different vertices");
        }
        if (hasEdge(from, to)) {
            return false;
        }
        addVertex(from);
        addVertex(to);
        lists.get(from).add(new Edge<>(to, weight));
        if (!directed) {                    // the same edge, seen from the other end
            lists.get(to).add(new Edge<>(from, weight));
        }
        edgeCount++;
        return true;
    }

    /** Returns true if an edge leads from one vertex to the other. */
    public boolean hasEdge(T from, T to) {
        if (!lists.containsKey(from)) {
            return false;
        }
        for (Edge<T> edge : lists.get(from)) {
            if (edge.to().equals(to)) {
                return true;
            }
        }
        return false;
    }

    /** Returns the edges that leave a vertex, for reading only.
        The vertex must be in the graph. */
    public List<Edge<T>> edgesFrom(T vertex) {
        List<Edge<T>> list = lists.get(vertex);
        if (list == null) {
            throw new IllegalArgumentException("no such vertex: " + vertex);
        }
        return Collections.unmodifiableList(list);
    }

    /** Returns how many edges leave a vertex. The vertex must be in the graph. */
    public int degree(T vertex) {
        return edgesFrom(vertex).size();
    }

    /** Returns all vertices, for reading only, in the order in which they were added. */
    public Set<T> vertices() {
        return Collections.unmodifiableSet(lists.keySet());
    }

    public int vertexCount() {
        return lists.size();
    }

    public int edgeCount() {
        return edgeCount;
    }
}
