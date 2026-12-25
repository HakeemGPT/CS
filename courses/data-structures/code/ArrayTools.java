/** Inserting and removing in a partially filled array.
    The items in use are a[0] to a[size - 1]. The caller keeps the size:
    after inserting it must add 1 to it, after removing it must subtract 1. */
public class ArrayTools {

    /** Puts item at index. The items from index on move one place to the right.
        Needs 0 <= index <= size, and at least one free place. */
    public static <T> void insertAt(T[] a, int size, int index, T item) {
        if (index < 0 || index > size) {
            throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        }
        if (size == a.length) {
            throw new IllegalStateException("the array is full");
        }
        for (int i = size; i > index; i--) {    // from the right end down to the gap
            a[i] = a[i - 1];
        }
        a[index] = item;
    }

    /** Takes out the item at index and returns it. Later items move one place to the left.
        Needs 0 <= index < size. */
    public static <T> T removeAt(T[] a, int size, int index) {
        checkInUse(size, index);
        T removed = a[index];
        for (int i = index; i < size - 1; i++) {    // from the gap up to the right end
            a[i] = a[i + 1];
        }
        a[size - 1] = null;
        return removed;
    }

    /** Takes out the item at index and returns it. The last item fills the gap,
        so the order changes. Needs 0 <= index < size. */
    public static <T> T removeAndFill(T[] a, int size, int index) {
        checkInUse(size, index);
        T removed = a[index];
        a[index] = a[size - 1];
        a[size - 1] = null;
        return removed;
    }

    private static void checkInUse(int size, int index) {
        if (index < 0 || index >= size) {
            throw new IndexOutOfBoundsException("index " + index + ", size " + size);
        }
    }
}
