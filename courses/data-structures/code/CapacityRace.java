/** Counts the copies made while a list grows, for two ways of growing. */
public class CapacityRace {

    /** Copies made by n adds, if a full array becomes 4 places longer. */
    public static long copiesAddingFour(int n) {
        long copies = 0;
        int capacity = 4;
        for (int size = 0; size < n; size++) {      // one add in each round
            if (size == capacity) {
                copies += size;
                capacity += 4;
            }
        }
        return copies;
    }

    /** Copies made by n adds, if a full array becomes twice as long. */
    public static long copiesDoubling(int n) {
        long copies = 0;
        int capacity = 4;
        for (int size = 0; size < n; size++) {
            if (size == capacity) {
                copies += size;
                capacity *= 2;
            }
        }
        return copies;
    }

    public static void main(String[] args) {
        System.out.printf("%9s %14s %9s%n", "n", "4 more", "doubling");
        for (int n = 10; n <= 100_000; n *= 10) {
            System.out.printf("%9d %14d %9d%n", n, copiesAddingFour(n), copiesDoubling(n));
        }
    }
}
