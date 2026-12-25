/** A list: items in positions 0, 1, 2, ... in the order the client chose.
    The same item may be in it several times. Items must not be null. */
public interface SimpleList<T> {

    /** Returns how many items are in the list. */
    int size();

    /** Returns true if the list has no items. */
    boolean isEmpty();

    /** Returns the item at index.
        Throws IndexOutOfBoundsException unless 0 <= index < size(). */
    T get(int index);

    /** Replaces the item at index by item. The size stays the same.
        Throws IndexOutOfBoundsException unless 0 <= index < size(). */
    void set(int index, T item);

    /** Puts item after the last item. */
    void add(T item);

    /** Puts item at index. The items from index on move up by one position.
        index may be size(): then item becomes the last one.
        Throws IndexOutOfBoundsException unless 0 <= index <= size(). */
    void add(int index, T item);

    /** Takes out the item at index and returns it. Later items move down by one position.
        Throws IndexOutOfBoundsException unless 0 <= index < size(). */
    T remove(int index);

    /** Returns the position of the first item equal to item, or -1 if there is none. */
    int indexOf(T item);
}
