import java.util.Arrays;

/** Merge sort: sort two halves, then merge them. The array must not contain null. */
public class MergeSorter {

    /** Sorts the whole array. Equal items keep their order. */
    public static <T extends Comparable<T>> void sort(T[] items) {
        T[] temp = Arrays.copyOf(items, items.length);      // one helper array for all merges
        sort(items, temp, 0, items.length - 1);
    }

    /** Sorts items[first] to items[last]. */
    private static <T extends Comparable<T>> void sort(T[] items, T[] temp, int first, int last) {
        if (first >= last) {
            return;                         // one item or none: already sorted
        }
        int middle = (first + last) / 2;
        sort(items, temp, first, middle);
        sort(items, temp, middle + 1, last);
        merge(items, temp, first, middle, last);
    }

    /** Merges two sorted neighbours: first to middle, and middle + 1 to last. */
    private static <T extends Comparable<T>> void merge(T[] items, T[] temp,
                                                        int first, int middle, int last) {
        for (int i = first; i <= last; i++) {
            temp[i] = items[i];
        }
        int left = first;                   // next unused item of the left half
        int right = middle + 1;             // next unused item of the right half
        int to = first;                     // next place to fill
        while (left <= middle && right <= last) {
            if (temp[left].compareTo(temp[right]) <= 0) {
                items[to] = temp[left];
                left++;
            } else {
                items[to] = temp[right];
                right++;
            }
            to++;
        }
        while (left <= middle) {            // the right half is used up: copy the rest
            items[to] = temp[left];
            left++;
            to++;
        }                                   // a rest of the right half is in place already
    }

    public static void main(String[] args) {
        Integer[] numbers = {6, 2, 9, 4, 3, 1, 8, 7};
        sort(numbers);
        System.out.println(Arrays.toString(numbers));

        String[] names = {"Omar", "Amal", "Rami", "Dana", "Hadi"};
        sort(names);
        System.out.println(Arrays.toString(names));

        Integer[] none = {};
        sort(none);
        System.out.println(Arrays.toString(none));
    }
}
