import java.util.NoSuchElementException;

/** Two divide-and-conquer methods, with a counter for the multiplications. */
public class DivideAndConquer {
    private static int multiplications = 0;

    /** Returns the largest number.
        Throws NoSuchElementException if there are no numbers. */
    public static int largest(int[] numbers) {
        if (numbers.length == 0) {
            throw new NoSuchElementException("no numbers");
        }
        return largestBetween(numbers, 0, numbers.length - 1);
    }

    /** Returns the largest number from index first to index last (first <= last). */
    private static int largestBetween(int[] numbers, int first, int last) {
        if (first == last) {                        // one number is the largest
            return numbers[first];
        }
        int middle = first + (last - first) / 2;    // split
        int left = largestBetween(numbers, first, middle);          // solve
        int right = largestBetween(numbers, middle + 1, last);      // solve
        return Math.max(left, right);               // combine
    }

    /** Returns base to the power exponent. The exponent must not be negative,
        and the result must fit into a long. */
    public static long power(long base, int exponent) {
        if (exponent == 0) {
            return 1;
        }
        long half = power(base, exponent / 2);      // one call, used twice
        long result = half * half;
        multiplications++;
        if (exponent % 2 == 1) {                    // odd: one factor is missing
            result = result * base;
            multiplications++;
        }
        return result;
    }

    /** The same contract as power, with a plain loop. */
    public static long powerLoop(long base, int exponent) {
        long result = 1;
        for (int i = 0; i < exponent; i++) {
            result = result * base;
            multiplications++;
        }
        return result;
    }

    private static void compare(long base, int exponent) {
        multiplications = 0;
        long fast = power(base, exponent);
        int fastCount = multiplications;
        multiplications = 0;
        long slow = powerLoop(base, exponent);
        System.out.println(base + "^" + exponent + " = " + fast + ", same: " + (fast == slow)
                + ", multiplications: " + fastCount + " and " + multiplications);
    }

    public static void main(String[] args) {
        int[] numbers = {23, 8, 41, 17, 35, 62, 5, 29};
        System.out.println("largest: " + largest(numbers));
        compare(3, 13);
        compare(2, 62);
        compare(1, 1000000);
    }
}
