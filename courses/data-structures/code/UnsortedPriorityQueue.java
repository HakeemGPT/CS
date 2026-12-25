import java.util.Arrays;
import java.util.NoSuchElementException;

/** A priority queue in an unsorted array: adding is quick, removing has to search. */
public class UnsortedPriorityQueue<T extends Comparable<T>> implements SimplePriorityQueue<T> {
    private T[] items;
    private int size;                       // items[0] to items[size - 1] are in use, in any order

    @SuppressWarnings("unchecked")
    public UnsortedPriorityQueue() {
        items = (T[]) new Comparable[8];    // see the text: new Object[8] would fail here
        size = 0;
    }

    @Override
    public void add(T item) {
        if (size == items.length) {
            items = Arrays.copyOf(items, 2 * items.length);
        }
        items[size] = item;
        size++;
    }

    @Override
    public T peekMin() {
        return items[indexOfMin()];
    }

    @Override
    public T removeMin() {
        int i = indexOfMin();
        T min = items[i];
        size--;
        items[i] = items[size];             // the last item fills the gap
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

    private int indexOfMin() {
        if (size == 0) {
            throw new NoSuchElementException("the priority queue is empty");
        }
        int best = 0;
        for (int i = 1; i < size; i++) {
            if (items[i].compareTo(items[best]) < 0) {
                best = i;
            }
        }
        return best;
    }
}
