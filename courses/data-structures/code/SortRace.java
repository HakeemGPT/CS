import java.util.Random;

/** Counts the comparisons that four sorts make on the same data. */
public class SortRace {

    /** A number that counts how often numbers of this kind are compared. */
    static class Counted implements Comparable<Counted> {
        static long comparisons = 0;        // shared by all objects of the class
        private final int value;

        Counted(int value) {
            this.value = value;
        }

        @Override
        public int compareTo(Counted other) {
            comparisons++;
            return Integer.compare(value, other.value);
        }
    }

    /** Makes n numbers: "random", "sorted" or "reversed". */
    private static Counted[] make(int n, String kind) {
        Random random = new Random(11);     // the same random numbers each time
        Counted[] items = new Counted[n];
        for (int i = 0; i < n; i++) {
            int value = i;
            if (kind.equals("random")) {
                value = random.nextInt(1000000);
            } else if (kind.equals("reversed")) {
                value = n - i;
            }
            items[i] = new Counted(value);
        }
        return items;
    }

    /** Sorts the items with the named sort, and returns the number of comparisons. */
    private static long count(String sort, Counted[] items) {
        Counted.comparisons = 0;
        if (sort.equals("selection")) {
            SimpleSorts.selectionSort(items);
        } else if (sort.equals("insertion")) {
            SimpleSorts.insertionSort(items);
        } else if (sort.equals("merge")) {
            MergeSorter.sort(items);
        } else {
            QuickSorter.sort(items);
        }
        return Counted.comparisons;
    }

    public static void main(String[] args) {
        String[] sorts = {"selection", "insertion", "merge", "quick"};
        String[] kinds = {"random", "sorted", "reversed"};
        int[] sizes = {1000, 2000};

        System.out.printf("%-9s%5s%11s%11s%8s%8s%n", "input", "n",
                "selection", "insertion", "merge", "quick");
        for (String kind : kinds) {
            for (int n : sizes) {
                System.out.printf("%-9s%5d", kind, n);
                for (String sort : sorts) {
                    int width = sort.length() == 9 ? 11 : 8;
                    System.out.printf("%" + width + "d", count(sort, make(n, kind)));
                }
                System.out.println();
            }
        }
    }
}
