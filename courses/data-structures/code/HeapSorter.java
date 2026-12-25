/** Heapsort: sorts an array inside itself, smallest first, with the help of a max-heap. */
public class HeapSorter {

    /** Sorts items from small to large. No item may be null. */
    public static <T extends Comparable<T>> void sort(T[] items) {
        // Part 1: turn the whole array into a max-heap
        for (int i = items.length / 2 - 1; i >= 0; i--) {
            siftDown(items, i, items.length);
        }
        // Part 2: move the largest item behind the heap, again and again
        for (int end = items.length - 1; end > 0; end--) {
            swap(items, 0, end);
            siftDown(items, 0, end);        // the heap is now items[0] to items[end - 1]
        }
    }

    /** Moves items[i] down while a child is larger. Only items[0] to items[end - 1] belong to the heap. */
    private static <T extends Comparable<T>> void siftDown(T[] items, int i, int end) {
        while (2 * i + 1 < end) {
            int child = 2 * i + 1;
            if (child + 1 < end && items[child + 1].compareTo(items[child]) > 0) {
                child++;                    // the right child is the larger one
            }
            if (items[i].compareTo(items[child]) >= 0) {
                return;
            }
            swap(items, i, child);
            i = child;
        }
    }

    private static <T> void swap(T[] items, int i, int j) {
        T old = items[i];
        items[i] = items[j];
        items[j] = old;
    }
}
