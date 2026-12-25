/** Recursive methods that show their calls, next to the same work done by loops. */
public class CallTrace {
    private static long calls = 0;          // how often fib has been called

    /** Returns the sum of the decimal digits. The number must not be negative. */
    public static int sumDigits(int number) {
        if (number < 10) {                  // base case: one digit is its own sum
            return number;
        }
        int last = number % 10;
        int rest = sumDigits(number / 10);  // recursive case: one digit fewer
        return rest + last;
    }

    /** Does the same work and prints every start and every return.
        depth is the number of frames of this method on the stack. */
    public static int tracedSum(int number, int depth) {
        String indent = "   ".repeat(depth - 1);
        System.out.println(indent + "sumDigits(" + number + ") starts");
        int result;
        if (number < 10) {
            result = number;
        } else {
            int last = number % 10;
            result = tracedSum(number / 10, depth + 1) + last;
        }
        System.out.println(indent + "sumDigits(" + number + ") returns " + result);
        return result;
    }

    /** The same sum with a loop. The number must not be negative. */
    public static int sumDigitsLoop(int number) {
        int sum = 0;
        while (number > 0) {
            sum = sum + number % 10;
            number = number / 10;
        }
        return sum;
    }

    /** Returns Fibonacci number n (n from 0 to 92) and counts its calls. */
    public static long fib(int n) {
        calls++;
        if (n <= 1) {                       // two base cases: 0 and 1
            return n;
        }
        return fib(n - 1) + fib(n - 2);
    }

    /** Returns Fibonacci number n (n from 0 to 92) with one short loop. */
    public static long fibLoop(int n) {
        long current = 0;
        long next = 1;
        for (int i = 0; i < n; i++) {
            long sum = current + next;
            current = next;
            next = sum;
        }
        return current;
    }

    public static void main(String[] args) {
        tracedSum(5274, 1);
        System.out.println("with a loop: " + sumDigitsLoop(5274));

        int[] tests = {5, 10, 20, 30};
        for (int n : tests) {
            calls = 0;
            long value = fib(n);
            System.out.println("fib(" + n + ") = " + value + ", calls: " + calls
                    + ", with a loop: " + fibLoop(n));
        }
    }
}
