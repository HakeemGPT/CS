import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.PriorityQueue;
import java.util.Set;

/** The shortest paths from one start to every vertex of a weighted graph.
    No weight that is met may be negative. */
public class DijkstraPaths<T> {

    /** A vertex that waits, with the distance that was known when it was added. */
    private static class Entry<T> implements Comparable<Entry<T>> {
        private final T vertex;
        private final int distance;

        private Entry(T vertex, int distance) {
            this.vertex = vertex;
            this.distance = distance;
        }

        @Override
        public int compareTo(Entry<T> other) {
            return Integer.compare(distance, other.distance);
        }
    }

    private final Map<T, Integer> distance = new HashMap<>();   // the best known so far
    private final Map<T, T> cameFrom = new HashMap<>();

    /** Works out all shortest paths from start, which must be in the graph. */
    public DijkstraPaths(Graph<T> graph, T start) {
        Set<T> finished = new HashSet<>();
        PriorityQueue<Entry<T>> waiting = new PriorityQueue<>();
        distance.put(start, 0);
        waiting.add(new Entry<>(start, 0));
        while (!waiting.isEmpty()) {
            T current = waiting.remove().vertex;
            if (!finished.add(current)) {
                continue;                       // an outdated entry: finished before
            }
            for (Graph.Edge<T> edge : graph.edgesFrom(current)) {
                if (edge.weight() < 0) {
                    throw new IllegalArgumentException("negative weight: " + edge.weight());
                }
                T next = edge.to();
                int candidate = distance.get(current) + edge.weight();
                if (!distance.containsKey(next) || candidate < distance.get(next)) {
                    distance.put(next, candidate);
                    cameFrom.put(next, current);
                    waiting.add(new Entry<>(next, candidate));
                }
            }
        }
    }

    /** Returns true if there is a path from the start to goal. */
    public boolean canReach(T goal) {
        return distance.containsKey(goal);
    }

    /** Returns the total weight of a shortest path from the start to goal.
        Throws a NoSuchElementException if there is no path. */
    public int distanceTo(T goal) {
        if (!canReach(goal)) {
            throw new NoSuchElementException("no path to " + goal);
        }
        return distance.get(goal);
    }

    /** Returns a shortest path from the start to goal, or an empty list if there is none. */
    public List<T> pathTo(T goal) {
        List<T> path = new ArrayList<>();
        if (!canReach(goal)) {
            return path;
        }
        for (T vertex = goal; vertex != null; vertex = cameFrom.get(vertex)) {
            path.add(vertex);
        }
        Collections.reverse(path);
        return path;
    }
}
