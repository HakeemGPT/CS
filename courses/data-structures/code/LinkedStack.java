import java.util.NoSuchElementException;

/** A stack made of linked nodes. The first node of the list is the top. */
public class LinkedStack<T> implements SimpleStack<T> {

    private static class Node<T> {
        private T item;
        private Node<T> next;               // the node below this one, or null

        Node(T item, Node<T> next) {
            this.item = item;
            this.next = next;
        }
    }

    private Node<T> top = null;             // null when the stack is empty
    private int size = 0;

    @Override
    public void push(T item) {
        top = new Node<>(item, top);        // the new node sits above the old top
        size++;
    }

    @Override
    public T pop() {
        if (isEmpty()) {
            throw new NoSuchElementException("pop on an empty stack");
        }
        T item = top.item;
        top = top.next;                     // the node below becomes the top
        size--;
        return item;
    }

    @Override
    public T peek() {
        if (isEmpty()) {
            throw new NoSuchElementException("peek on an empty stack");
        }
        return top.item;
    }

    @Override
    public boolean isEmpty() {
        return top == null;
    }

    @Override
    public int size() {
        return size;
    }
}
