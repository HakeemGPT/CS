import java.util.Arrays;
import java.util.NoSuchElementException;

/** A priority queue kept as a min-heap in an array, from index 0. */
public class MinHeap<T extends Comparable<T>> implements SimplePriorityQueue<T> {
    private T[] items;
    private int size;       // items[0] to items[size - 1] are in use, no parent larger than its child

    @SuppressWarnings("unchecked")
    public MinHeap() {
        items = (T[]) new Comparable[8];
        size = 0;
    }

    /** Builds a heap from the items of start. The array start is not changed. (Lesson 9.3) */
    @SuppressWarnings("unchecked")
    public MinHeap(T[] start) {
        items = (T[]) new Comparable[Math.max(8, start.length)];
        size = start.length;
        for (int i = 0; i < size; i++) {
            items[i] = start[i];
        }
        for (int i = size / 2 - 1; i >= 0; i--) {
            siftDown(i);
        }
    }

    @Override
    public void add(T item) {
        if (size == items.length) {
            items = Arrays.copyOf(items, 2 * items.length);
        }
        items[size] = item;             // the next free place keeps the tree complete
        size++;
        siftUp(size - 1);
    }

    @Override
    public T peekMin() {
        if (size == 0) {
            throw new NoSuchElementException("the priority queue is empty");
        }
        return items[0];
    }

    @Override
    public T removeMin() {
        T min = peekMin();              // throws if there is nothing
        size--;
        items[0] = items[size];         // the last item moves to the root
        items[size] = null;
        siftDown(0);
        return min;
    }

    @Override
    public boolean isEmpty() {
        return size == 0;
    }

    @Override
    public int size() {
        return size;
    }

    /** Shows the items in the order of the array, which is not sorted order. */
    @Override
    public String toString() {
        return Arrays.toString(Arrays.copyOf(items, size));
    }

    /** Moves the item at index i up while it is smaller than its parent. */
    private void siftUp(int i) {
        while (i > 0) {
            int parent = (i - 1) / 2;
            if (items[i].compareTo(items[parent]) >= 0) {
                return;
            }
            swap(i, parent);
            i = parent;
        }
    }

    /** Moves the item at index i down while a child is smaller. */
    private void siftDown(int i) {
        while (2 * i + 1 < size) {                  // as long as there is a left child
            int child = 2 * i + 1;
            if (child + 1 < size && items[child + 1].compareTo(items[child]) < 0) {
                child++;                            // the right child is the smaller one
            }
            if (items[i].compareTo(items[child]) <= 0) {
                return;
            }
            swap(i, child);
            i = child;
        }
    }

    private void swap(int i, int j) {
        T old = items[i];
        items[i] = items[j];
        items[j] = old;
    }
}
