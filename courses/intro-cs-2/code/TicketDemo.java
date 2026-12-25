/**
   Demonstrates the Ticket class's static field and
   static method.
*/
public class TicketDemo
{
   public static void main(String[] args)
   {
      System.out.println("Issued so far: " + Ticket.getIssued());

      Ticket a = new Ticket("Concert");
      Ticket b = new Ticket("Concert");
      Ticket c = new Ticket("Football match");

      System.out.println(a.getEvent() + " #" + a.getNumber());
      System.out.println(b.getEvent() + " #" + b.getNumber());
      System.out.println(c.getEvent() + " #" + c.getNumber());
      System.out.println("Issued so far: " + Ticket.getIssued());
   }
}
