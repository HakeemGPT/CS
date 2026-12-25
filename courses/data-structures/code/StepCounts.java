/** Counts the steps of five typical loops.
    In each method, one step is one pass through the innermost loop body. */
public class StepCounts {

    /** One loop over n elements. */
    public static long single(int n) {
        long steps = 0;
        for (int i = 0; i < n; i++) {
            steps++;
        }
        return steps;
    }

    /** Two loops, one after the other. */
    public static long oneAfterAnother(int n) {
        long steps = 0;
        for (int i = 0; i < n; i++) {
            steps++;
        }
        for (int i = 0; i < n; i++) {
            steps++;
        }
        return steps;
    }

    /** A loop inside a loop. */
    public static long nested(int n) {
        long steps = 0;
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                steps++;
            }
        }
        return steps;
    }

    /** Every pair once: the inner loop starts after i. */
    public static long pairs(int n) {
        long steps = 0;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                steps++;
            }
        }
        return steps;
    }

    /** Halves the size until one element is left. */
    public static long halving(int n) {
        long steps = 0;
        for (int size = n; size > 1; size = size / 2) {
            steps++;
        }
        return steps;
    }

    public static void main(String[] args) {
        int[] sizes = {10, 100, 1000, 2000};
        System.out.println("     n  single  after    nested     pairs  halving");
        for (int n : sizes) {
            System.out.printf("%6d%8d%7d%10d%10d%9d%n", n, single(n),
                    oneAfterAnother(n), nested(n), pairs(n), halving(n));
        }
    }
}
