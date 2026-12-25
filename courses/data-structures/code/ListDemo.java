/** Three lists behind one interface, and the cost of two ways to visit every item. */
public class ListDemo {

    /** Works with any list: it knows only what SimpleList promises. */
    public static void tryOut(String name, SimpleList<String> list) {
        list.add("Amal");
        list.add("Dana");
        list.add("Hadi");
        list.add(1, "Basel");
        list.set(0, "Zaid");
        String removed = list.remove(2);
        System.out.println(name + ": size " + list.size() + ", first " + list.get(0)
                + ", last " + list.get(list.size() - 1) + ", removed " + removed
                + ", Hadi at " + list.indexOf("Hadi"));
    }

    /** Counts the links that get(0), get(1), ..., get(n - 1) follow in a SinglyLinkedList. */
    public static long linksByIndex(int n) {
        long links = 0;
        for (int index = 0; index < n; index++) {
            for (int i = 0; i < index; i++) {   // the loop inside nodeAt
                links++;
            }
        }
        return links;
    }

    /** Counts the links of one walk from the first node until there is none left. */
    public static long linksByWalking(int n) {
        long links = 0;
        for (int i = 0; i < n; i++) {
            links++;
        }
        return links;
    }

    public static void main(String[] args) {
        tryOut("DynamicArray", new DynamicArray<>());
        tryOut("SinglyLinkedList", new SinglyLinkedList<>());
        tryOut("DoublyLinkedList", new DoublyLinkedList<>());

        System.out.println("       n    by index  walking");
        int[] sizes = {10, 100, 1000, 10000};
        for (int n : sizes) {
            System.out.printf("%8d%12d%9d%n", n, linksByIndex(n), linksByWalking(n));
        }
    }
}
