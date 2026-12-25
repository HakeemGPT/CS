/** One waiting room, served through the interface. */
public class EmergencyDemo {

    /** Works with any priority queue of patients. The queue must be empty at the start. */
    public static void serve(SimplePriorityQueue<EmergencyPatient> room) {
        room.add(new EmergencyPatient("Omar", 4, 1));
        room.add(new EmergencyPatient("Lina", 2, 2));
        room.add(new EmergencyPatient("Hadi", 3, 3));
        room.add(new EmergencyPatient("Dana", 2, 4));
        room.add(new EmergencyPatient("Amal", 5, 5));
        System.out.println(room.size() + " waiting, next: " + room.peekMin());
        System.out.println("treated: " + room.removeMin());
        System.out.println("treated: " + room.removeMin());
        room.add(new EmergencyPatient("Basel", 1, 6));
        System.out.println("Basel arrives, urgency 1");
        while (!room.isEmpty()) {
            System.out.println("treated: " + room.removeMin());
        }
    }

    public static void main(String[] args) {
        System.out.println("Unsorted array");
        serve(new UnsortedPriorityQueue<>());
        System.out.println("Sorted array");
        serve(new SortedPriorityQueue<>());
    }
}
