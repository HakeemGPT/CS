import java.math.BigInteger;

/** Prints how the common kinds of growth behave when n doubles. */
public class GrowthTable {

    /** Returns log2 of n, rounded down: how often n can be halved (Lesson 2.1). */
    public static int log2(int n) {
        int steps = 0;
        while (n > 1) {
            n = n / 2;
            steps++;
        }
        return steps;
    }

    public static void main(String[] args) {
        int[] sizes = {1, 2, 4, 8, 16, 32, 64};
        System.out.println("   n  log n  n log n     n^2  2^n");
        for (int n : sizes) {
            long square = (long) n * n;
            BigInteger power = BigInteger.ONE.shiftLeft(n);   // 2 to the power n
            System.out.printf("%4d%7d%9d%8d  %s%n",
                    n, log2(n), n * log2(n), square, power);
        }
    }
}
