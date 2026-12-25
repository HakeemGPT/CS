import java.util.Arrays;

/** A list that keeps its items in an array and changes to a longer one when it is full. */
public class DynamicArray<T> implements SimpleList<T> {
    private static final int MIN_CAPACITY = 4;

    private T[] items;          // items[0] to items[size - 1] are in use, the rest is null
    private int size = 0;

    @SuppressWarnings("unchecked")
    public DynamicArray() {
        items = (T[]) new Object[MIN_CAPACITY];     // Java does not allow new T[4]
    }

    @Override
    public int size() {
        return size;
    }

    @Override
    public boolean isEmpty() {
        return size == 0;
    }

    /** Returns how many items fit in before the next change of array. */
    public int capacity() {
        return items.length;
    }

    @Override
    public T get(int index) {
        checkIndex(index, size - 1);
        return items[index];
    }

    @Override
    public void set(int index, T item) {
        checkIndex(index, size - 1);
        items[index] = item;
    }

    @Override
    public void add(T item) {
        add(size, item);
    }

    @Override
    public void add(int index, T item) {
        checkIndex(index, size);                    // index == size is allowed here
        if (size == items.length) {
            resize(2 * items.length);
        }
        for (int i = size; i > index; i--) {
            items[i] = items[i - 1];
        }
        items[index] = item;
        size++;
    }

    @Override
    public T remove(int index) {
        checkIndex(index, size - 1);
        T removed = items[index];
        for (int i = index; i < size - 1; i++) {
            items[i] = items[i + 1];
        }
        size--;
        items[size] = null;
        if (items.length > MIN_CAPACITY && size <= items.length / 4) {
            resize(items.length / 2);
        }
        return removed;
    }

    @Override
    public int indexOf(T item) {
        for (int i = 0; i < size; i++) {
            if (items[i].equals(item)) {
                return i;
            }
        }
        return -1;
    }

    /** Shows the items in use, for example [tea, milk]. */
    @Override
    public String toString() {
        StringBuilder text = new StringBuilder("[");
        for (int i = 0; i < size; i++) {
            if (i > 0) {
                text.append(", ");
            }
            text.append(items[i]);
        }
        return text.append("]").toString();
    }

    /** Continues in a new array of the given length, which must be at least size. */
    private void resize(int newCapacity) {
        items = Arrays.copyOf(items, newCapacity);  // copies every item: O(n)
    }

    /** Throws an exception unless 0 <= index <= last. */
    private void checkIndex(int index, int last) {
        if (index < 0 || index > last) {
            throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        }
    }
}
