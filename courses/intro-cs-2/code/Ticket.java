/**
   A numbered ticket. Every ticket gets the next number
   from a counter that belongs to the class, not to any
   one ticket.
*/
public class Ticket
{
   private static int nextNumber = 1;    // One copy, shared by all tickets
   private int number;                   // One copy per ticket
   private String event;

   /** Creates a ticket with the next number. */
   public Ticket(String event)
   {
      this.event = event;
      number = nextNumber;               // Take the shared value...
      nextNumber++;                      // ...and move it on for the next ticket
   }

   public int getNumber()
   {
      return number;
   }

   public String getEvent()
   {
      return event;
   }

   /** Static: works without any Ticket object. */
   public static int getIssued()
   {
      return nextNumber - 1;             // Uses only static fields
   }
}
