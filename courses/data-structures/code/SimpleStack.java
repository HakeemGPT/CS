/** A stack: items go in and come out at one end only, called the top. */
public interface SimpleStack<T> {

    /** Puts item on top of the stack. The item must not be null. */
    void push(T item);

    /** Takes the top item off the stack and returns it.
        Throws NoSuchElementException if the stack is empty. */
    T pop();

    /** Returns the top item and leaves it where it is.
        Throws NoSuchElementException if the stack is empty. */
    T peek();

    /** Returns true if there are no items on the stack. */
    boolean isEmpty();

    /** Returns how many items are on the stack. */
    int size();
}
