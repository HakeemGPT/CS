/** The quickest ways from the bakery to every place on its delivery map. */
public class DijkstraDemo {
    public static void main(String[] args) {
        Graph<String> town = new Graph<>(false);
        town.addEdge("Bakery", "Market", 4);
        town.addEdge("Bakery", "School", 2);
        town.addEdge("School", "Market", 1);
        town.addEdge("Market", "Clinic", 5);
        town.addEdge("School", "Library", 9);
        town.addEdge("Clinic", "Library", 2);
        town.addEdge("Clinic", "Station", 6);
        town.addEdge("Library", "Station", 3);
        town.addVertex("Airport");                      // no road leads there

        DijkstraPaths<String> paths = new DijkstraPaths<>(town, "Bakery");
        for (String place : town.vertices()) {
            if (paths.canReach(place)) {
                System.out.println(place + ": " + paths.distanceTo(place)
                        + " minutes, " + paths.pathTo(place));
            } else {
                System.out.println(place + ": no way");
            }
        }
        System.out.println("Fewest roads: " + GraphWalks.pathTo(
                GraphWalks.breadthFirst(town, "Bakery"), "Station"));
    }
}
