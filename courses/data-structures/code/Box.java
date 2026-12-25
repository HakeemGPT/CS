/** A box that holds one item. T stands for the type of the item. */
public class Box<T> {
    private T content;                      // null while the box is empty

    public void put(T item) {
        content = item;
    }

    public T get() {
        return content;
    }

    public boolean isEmpty() {
        return content == null;
    }
}
