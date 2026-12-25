import java.util.Locale;
import java.util.Random;

/** Builds search trees from the same numbers in different orders and measures their heights. */
public class HeightExperiment {
    private static final int TRIALS = 100;      // random orders tried for each size

    /** Adds the numbers to an empty search tree in the order given, and returns its height. */
    public static int heightOf(int[] numbers) {
        SearchTree<Integer> tree = new SearchTree<>();
        for (int number : numbers) {
            tree.add(number);
        }
        return tree.height();
    }

    /** Returns the numbers 1 to n in increasing order. */
    public static int[] sorted(int n) {
        int[] numbers = new int[n];
        for (int i = 0; i < n; i++) {
            numbers[i] = i + 1;
        }
        return numbers;
    }

    /** Puts the numbers into a random order. */
    public static void shuffle(int[] numbers, Random random) {
        for (int i = numbers.length - 1; i > 0; i--) {
            int j = random.nextInt(i + 1);      // any place from 0 to i
            int temp = numbers[i];
            numbers[i] = numbers[j];
            numbers[j] = temp;
        }
    }

    /** Returns the least height that a binary tree with n nodes can have, for n of at least 1. */
    public static int leastHeight(int n) {
        int height = 0;
        while (n > 1) {
            n = n / 2;
            height++;
        }
        return height;
    }

    public static void main(String[] args) {
        Random random = new Random(8);          // a fixed seed: the same orders in every run
        int[] sizes = {15, 127, 1023, 16383};
        System.out.println("     n  least  lowest  average  highest     sorted");
        for (int n : sizes) {
            int lowest = n;
            int highest = 0;
            int sum = 0;
            for (int trial = 0; trial < TRIALS; trial++) {
                int[] numbers = sorted(n);
                shuffle(numbers, random);
                int height = heightOf(numbers);
                lowest = Math.min(lowest, height);
                highest = Math.max(highest, height);
                sum += height;
            }
            String line = (n < 2000) ? "" + heightOf(sorted(n)) : "not built";
            System.out.printf(Locale.US, "%6d %6d %7d %8.2f %8d %10s%n",
                    n, leastHeight(n), lowest, (double) sum / TRIALS, highest, line);
        }
    }
}
