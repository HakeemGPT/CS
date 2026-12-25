import java.util.Arrays;

/** A bag that writes down every item, one after another. */
public class ArrayBag<T> implements Bag<T> {
    private T[] items;
    private int size = 0;                   // items[0] to items[size - 1] are in use

    @SuppressWarnings("unchecked")
    public ArrayBag() {
        items = (T[]) new Object[4];        // Java does not allow new T[4]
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
    public boolean remove(T item) {
        for (int i = 0; i < size; i++) {
            if (items[i].equals(item)) {
                size--;
                items[i] = items[size];     // the last item fills the gap
                items[size] = null;
                return true;
            }
        }
        return false;
    }

    @Override
    public int count(T item) {
        int copies = 0;
        for (int i = 0; i < size; i++) {
            if (items[i].equals(item)) {
                copies++;
            }
        }
        return copies;
    }

    @Override
    public int size() {
        return size;
    }
}
