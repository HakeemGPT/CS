/** Binary search in a sorted array of whole numbers, written in several ways. */
public class BinarySearcher {

    /** Returns an index at which wanted stands, or -1 if it is not there.
        The numbers must be sorted, smallest first. */
    public static int find(int[] numbers, int wanted) {
        int first = 0;
        int last = numbers.length - 1;
        while (first <= last) {                     // the window is not empty
            int middle = first + (last - first) / 2;
            if (numbers[middle] == wanted) {
                return middle;
            } else if (numbers[middle] < wanted) {
                first = middle + 1;                 // drop the left part
            } else {
                last = middle - 1;                  // drop the right part
            }
        }
        return -1;
    }

    /** The same contract as find, written with recursion. */
    public static int findRecursive(int[] numbers, int wanted) {
        return findBetween(numbers, wanted, 0, numbers.length - 1);
    }

    /** Searches only from index first to index last, both included. */
    private static int findBetween(int[] numbers, int wanted, int first, int last) {
        if (first > last) {                         // base case: nothing left
            return -1;
        }
        int middle = first + (last - first) / 2;
        if (numbers[middle] == wanted) {            // base case: found
            return middle;
        }
        if (numbers[middle] < wanted) {
            return findBetween(numbers, wanted, middle + 1, last);
        }
        return findBetween(numbers, wanted, first, middle - 1);
    }

    /** Returns the index of the first number that is not smaller than wanted,
        or numbers.length if all are smaller. The numbers must be sorted. */
    public static int firstNotSmaller(int[] numbers, int wanted) {
        int first = 0;
        int last = numbers.length - 1;
        while (first <= last) {
            int middle = first + (last - first) / 2;
            if (numbers[middle] < wanted) {
                first = middle + 1;
            } else {
                last = middle - 1;                  // go on searching to the left
            }
        }
        return first;
    }

    /** Returns the first index at which wanted stands, or -1. */
    public static int firstIndexOf(int[] numbers, int wanted) {
        int place = firstNotSmaller(numbers, wanted);
        if (place < numbers.length && numbers[place] == wanted) {
            return place;
        }
        return -1;
    }

    /** Returns the largest number of looks that find can need for this size. */
    public static int mostLooks(int size) {
        int looks = 0;
        while (size > 0) {
            looks++;
            size = size / 2;
        }
        return looks;
    }

    public static void main(String[] args) {
        int[] tickets = {4, 9, 15, 22, 28, 33, 41, 50, 57, 63, 70, 86};
        int[] tests = {28, 30, 4, 90};
        for (int wanted : tests) {
            System.out.println(wanted + ": loop " + find(tickets, wanted)
                    + ", recursion " + findRecursive(tickets, wanted)
                    + ", place " + firstNotSmaller(tickets, wanted));
        }

        int[] marks = {55, 60, 68, 72, 72, 72, 72, 80, 85, 91};
        System.out.println("72: any " + find(marks, 72)
                + ", first " + firstIndexOf(marks, 72));

        int[] sizes = {12, 1000, 1000000, 1000000000};
        for (int size : sizes) {
            System.out.println(size + " elements: at most " + mostLooks(size) + " looks");
        }
    }
}
