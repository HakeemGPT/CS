import java.util.TreeMap;

/** A bus timetable in Java's own balanced tree. The key is the time, the value the destination. */
public class TreeMapTimetable {
    public static void main(String[] args) {
        TreeMap<String, String> buses = new TreeMap<>();
        buses.put("09:00", "Jericho");
        buses.put("07:30", "Nablus");
        buses.put("12:15", "Nablus");
        buses.put("06:45", "Hebron");
        buses.put("10:30", "Jenin");

        System.out.println(buses);
        System.out.println("The 07:30 goes to " + buses.get("07:30"));
        System.out.println("First bus: " + buses.firstKey());
        System.out.println("Next bus from 08:00 on: " + buses.ceilingKey("08:00"));
        System.out.println("Last bus up to 08:00: " + buses.floorKey("08:00"));
        System.out.println("Next bus from 13:00 on: " + buses.ceilingKey("13:00"));
        System.out.println("Buses before 10:00: " + buses.headMap("10:00"));

        String old = buses.put("07:30", "Ramallah");
        System.out.println("07:30 changed from " + old + " to " + buses.get("07:30"));
        System.out.println(buses.size() + " buses");
    }
}
