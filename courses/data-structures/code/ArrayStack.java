import java.util.Arrays;
import java.util.NoSuchElementException;

/** A stack in an array. The bottom is at index 0, the top at index size - 1. */
public class ArrayStack<T> implements SimpleStack<T> {
    private T[] items;
    private int size = 0;                   // items[0] to items[size - 1] are in use

    @SuppressWarnings("unchecked")
    public ArrayStack() {
        items = (T[]) new Object[4];        // Java does not allow new T[4]
    }

    @Override
    public void push(T item) {
        if (size == items.length) {         // full: continue in an array twice as long
            items = Arrays.copyOf(items, 2 * items.length);
        }
        items[size] = item;
        size++;
    }

    @Override
    public T pop() {
        if (isEmpty()) {
            throw new NoSuchElementException("pop on an empty stack");
        }
        size--;
        T item = items[size];
        items[size] = null;                 // forget the item, so its memory can be freed
        return item;
    }

    @Override
    public T peek() {
        if (isEmpty()) {
            throw new NoSuchElementException("peek on an empty stack");
        }
        return items[size - 1];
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
