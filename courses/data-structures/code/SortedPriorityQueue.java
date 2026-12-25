import java.util.Arrays;
import java.util.NoSuchElementException;

/** A priority queue in a sorted array, largest first: removing is quick, adding has to shift. */
public class SortedPriorityQueue<T extends Comparable<T>> implements SimplePriorityQueue<T> {
    private T[] items;
    private int size;                       // items[0] >= items[1] >= ... >= items[size - 1]

    @SuppressWarnings("unchecked")
    public SortedPriorityQueue() {
        items = (T[]) new Comparable[8];
        size = 0;
    }

    @Override
    public void add(T item) {
        if (size == items.length) {
            items = Arrays.copyOf(items, 2 * items.length);
        }
        int i = size;
        while (i > 0 && items[i - 1].compareTo(item) <= 0) {
            items[i] = items[i - 1];        // smaller or equal: one place to the right
            i--;
        }
        items[i] = item;
        size++;
    }

    @Override
    public T peekMin() {
        if (size == 0) {
            throw new NoSuchElementException("the priority queue is empty");
        }
        return items[size - 1];
    }

    @Override
    public T removeMin() {
        T min = peekMin();                  // throws if there is nothing
        size--;
        items[size] = null;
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
}
