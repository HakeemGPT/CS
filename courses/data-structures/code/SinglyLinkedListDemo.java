/** Uses a singly linked list for the people waiting at a clinic. */
public class SinglyLinkedListDemo {
    public static void main(String[] args) {
        SinglyLinkedList<String> waiting = new SinglyLinkedList<>();
        waiting.add("Amal");
        waiting.add("Dana");
        waiting.add("Hadi");
        System.out.println(waiting + " size " + waiting.size());

        waiting.add(1, "Basel");
        waiting.addFirst("Zaid");
        System.out.println(waiting + " size " + waiting.size());

        System.out.println("Removed " + waiting.remove(2));
        System.out.println(waiting + " Hadi is at " + waiting.indexOf("Hadi")
                + ", Omar at " + waiting.indexOf("Omar"));

        while (!waiting.isEmpty()) {
            System.out.println("Next: " + waiting.removeFirst());
        }
        System.out.println(waiting + " size " + waiting.size());
    }
}
