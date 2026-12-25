/**
   A classroom: building, room number and capacity.
   Has an equals method, a copy method and a copy
   constructor.
*/
public class Room
{
   private String building;
   private int number;
   private int capacity;

   public Room(String building, int number, int capacity)
   {
      this.building = building;
      this.number = number;
      this.capacity = capacity;
   }

   /** Copy constructor: makes this room a copy of other. */
   public Room(Room other)
   {
      building = other.building;
      number = other.number;
      capacity = other.capacity;
   }

   public int getCapacity()
   {
      return capacity;
   }

   public void setCapacity(int capacity)
   {
      this.capacity = capacity;
   }

   /** True if other holds the same values as this room. */
   public boolean equals(Room other)
   {
      return building.equals(other.building) &&     // Strings: equals
             number == other.number &&               // ints: ==
             capacity == other.capacity;
   }

   /** Returns a new Room holding the same values. */
   public Room copy()
   {
      return new Room(building, number, capacity);
   }
}
