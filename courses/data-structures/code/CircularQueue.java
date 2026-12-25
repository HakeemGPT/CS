import java.util.NoSuchElementException;

/** A queue in an array whose end is followed by its beginning. */
public class CircularQueue<T> implements SimpleQueue<T> {
    private T[] items;
    private int front = 0;                  // index of the first item in line
    private int size = 0;                   // in use: size places, from front on, going round

    @SuppressWarnings("unchecked")
    public CircularQueue() {
        items = (T[]) new Object[4];        // Java does not allow new T[4]
    }

    @Override
    public void enqueue(T item) {
        if (size == items.length) {
            grow();
        }
        int back = (front + size) % items.length;       // the first free place
        items[back] = item;
        size++;
    }

    @Override
    public T dequeue() {
        if (isEmpty()) {
            throw new NoSuchElementException("dequeue on an empty queue");
        }
        T item = items[front];
        items[front] = null;                // forget the item
        front = (front + 1) % items.length; // after the last index comes 0
        size--;
        return item;
    }

    @Override
    public T peek() {
        if (isEmpty()) {
            throw new NoSuchElementException("peek on an empty queue");
        }
        return items[front];
    }

    @Override
    public boolean isEmpty() {
        return size == 0;
    }

    @Override
    public int size() {
        return size;
    }

    /** Copies the items, in the order of the line, into an array twice as long. */
    @SuppressWarnings("unchecked")
    private void grow() {
        T[] larger = (T[]) new Object[2 * items.length];
        for (int i = 0; i < size; i++) {
            larger[i] = items[(front + i) % items.length];
        }
        items = larger;
        front = 0;
    }
}
