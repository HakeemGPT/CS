/** Shows a DynamicArray growing, changing and shrinking. */
public class DynamicArrayDemo {

    private static void show(String what, DynamicArray<String> list) {
        System.out.println(what + ": " + list + " size " + list.size()
                + ", capacity " + list.capacity());
    }

    public static void main(String[] args) {
        DynamicArray<String> songs = new DynamicArray<>();
        show("new", songs);
        for (String title : new String[] {"Rain", "Olive", "Harbour", "Night"}) {
            songs.add(title);
        }
        show("four songs", songs);
        songs.add("Bread");
        show("a fifth", songs);
        songs.add(1, "Sea");
        show("Sea at 1", songs);
        songs.set(0, "Dawn");
        System.out.println("at 0: " + songs.get(0) + ", Night at "
                + songs.indexOf("Night") + ", Rain at " + songs.indexOf("Rain"));
        while (songs.size() > 2) {
            songs.remove(0);
        }
        show("two left", songs);
        try {
            songs.get(2);
        } catch (IndexOutOfBoundsException e) {
            System.out.println("get(2): " + e.getMessage());
        }
    }
}
