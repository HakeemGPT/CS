/** One class, two types of box. */
public class BoxDemo {
    public static void main(String[] args) {
        Box<String> nameBox = new Box<>();
        nameBox.put("Lina");
        String name = nameBox.get();        // no cast
        System.out.println(name + " has " + name.length() + " letters");

        Box<Integer> markBox = new Box<>();
        markBox.put(87);                    // the int 87 becomes an Integer
        int mark = markBox.get();           // and the Integer becomes an int
        System.out.println("New mark: " + (mark + 5));
    }
}
