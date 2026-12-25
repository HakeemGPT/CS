import java.util.Arrays;

/** Three simple ways to sort an array. The array must not contain null. */
public class SimpleSorts {

    /** Finds the smallest of the remaining items and swaps it into place, again and again. */
    public static <T extends Comparable<T>> void selectionSort(T[] items) {
        for (int start = 0; start < items.length - 1; start++) {
            int smallest = start;
            for (int i = start + 1; i < items.length; i++) {
                if (items[i].compareTo(items[smallest]) < 0) {
                    smallest = i;
                }
            }
            swap(items, start, smallest);
        }
    }

    /** Takes one item after another and inserts it among the sorted items before it. */
    public static <T extends Comparable<T>> void insertionSort(T[] items) {
        for (int next = 1; next < items.length; next++) {
            T card = items[next];           // items[0] to items[next - 1] are sorted
            int gap = next;
            while (gap > 0 && items[gap - 1].compareTo(card) > 0) {
                items[gap] = items[gap - 1];    // a larger item moves one place right
                gap--;
            }
            items[gap] = card;
        }
    }

    /** Swaps neighbours that are in the wrong order, until a round needs no swap. */
    public static <T extends Comparable<T>> void bubbleSort(T[] items) {
        int end = items.length - 1;         // items after end are in their final places
        boolean swapped = true;
        while (swapped) {
            swapped = false;
            for (int i = 0; i < end; i++) {
                if (items[i].compareTo(items[i + 1]) > 0) {
                    swap(items, i, i + 1);
                    swapped = true;
                }
            }
            end--;
        }
    }

    private static <T> void swap(T[] items, int a, int b) {
        T temp = items[a];
        items[a] = items[b];
        items[b] = temp;
    }

    public static void main(String[] args) {
        Integer[] numbers = {7, 3, 5, 8, 2};

        Integer[] first = numbers.clone();
        selectionSort(first);
        System.out.println("Selection: " + Arrays.toString(first));

        Integer[] second = numbers.clone();
        insertionSort(second);
        System.out.println("Insertion: " + Arrays.toString(second));

        Integer[] third = numbers.clone();
        bubbleSort(third);
        System.out.println("Bubble:    " + Arrays.toString(third));

        String[] names = {"Omar", "Amal", "Rami", "Dana"};
        insertionSort(names);
        System.out.println("Names:     " + Arrays.toString(names));

        Integer[] none = {};
        insertionSort(none);
        System.out.println("Empty:     " + Arrays.toString(none));
    }
}
