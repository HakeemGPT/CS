import java.util.Arrays;
import java.util.Random;

/** Quicksort with a random pivot. The array must not contain null. */
public class QuickSorter {
    private static final Random RANDOM = new Random();

    /** Sorts the whole array in place. Equal items may change their order. */
    public static <T extends Comparable<T>> void sort(T[] items) {
        sort(items, 0, items.length - 1);
    }

    /** Sorts items[first] to items[last]. */
    private static <T extends Comparable<T>> void sort(T[] items, int first, int last) {
        if (first >= last) {
            return;                         // one item or none: already sorted
        }
        int pivotAt = partition(items, first, last);
        sort(items, first, pivotAt - 1);
        sort(items, pivotAt + 1, last);
    }

    /** Chooses a pivot and puts it into its final place, with the smaller items
        before it and all others after it. Returns that place. */
    private static <T extends Comparable<T>> int partition(T[] items, int first, int last) {
        swap(items, first + RANDOM.nextInt(last - first + 1), last);
        T pivot = items[last];
        int border = first;                 // items[first] to items[border - 1] are smaller
        for (int i = first; i < last; i++) {
            if (items[i].compareTo(pivot) < 0) {
                swap(items, i, border);
                border++;
            }
        }
        swap(items, border, last);          // the pivot goes between the two groups
        return border;
    }

    private static <T> void swap(T[] items, int a, int b) {
        T temp = items[a];
        items[a] = items[b];
        items[b] = temp;
    }

    public static void main(String[] args) {
        Integer[] numbers = {7, 2, 9, 4, 8, 1, 5};
        sort(numbers);
        System.out.println(Arrays.toString(numbers));

        String[] names = {"Omar", "Amal", "Rami", "Dana", "Hadi"};
        sort(names);
        System.out.println(Arrays.toString(names));

        Integer[] one = {42};
        sort(one);
        System.out.println(Arrays.toString(one));
    }
}
