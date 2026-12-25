/** Finds the best, worst and average cost of two searches by trying every element.
    One step is looking at one element. */
public class SearchCases {

    /** Sequential search: returns the number of elements looked at. */
    public static int stepsSequential(int[] a, int wanted) {
        for (int i = 0; i < a.length; i++) {
            if (a[i] == wanted) {
                return i + 1;
            }
        }
        return a.length;                    // not there: everything was looked at
    }

    /** Binary search in a sorted array: returns the number of elements looked at. */
    public static int stepsBinary(int[] a, int wanted) {
        int first = 0;
        int last = a.length - 1;
        int steps = 0;
        while (first <= last) {
            int middle = (first + last) / 2;
            steps++;
            if (a[middle] == wanted) {
                return steps;
            } else if (a[middle] < wanted) {
                first = middle + 1;
            } else {
                last = middle - 1;
            }
        }
        return steps;
    }

    /** Searches once for each element of a, and prints a line of results. */
    public static void report(int[] a, boolean binary) {
        int best = Integer.MAX_VALUE;
        int worst = 0;
        long total = 0;
        for (int wanted : a) {
            int steps = binary ? stepsBinary(a, wanted) : stepsSequential(a, wanted);
            best = Math.min(best, steps);
            worst = Math.max(worst, steps);
            total += steps;
        }
        double average = (double) total / a.length;
        System.out.printf("%-10s%6d%6d%6d%9.2f%n",
                binary ? "binary" : "sequential", a.length, best, worst, average);
    }

    public static void main(String[] args) {
        System.out.println("search         n  best worst  average");
        for (int n : new int[] {10, 1000}) {
            int[] a = new int[n];
            for (int i = 0; i < n; i++) {
                a[i] = 2 * i;               // sorted: 0, 2, 4, ...
            }
            report(a, false);
            report(a, true);
        }
    }
}
