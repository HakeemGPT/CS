using UnityEngine;

// Build step 18: put this on the bird (the object with the collider).
// The bird flies from where it starts to the marker B. The ninja can land on it
// and ride along. At B the bird is removed, unless Back And Forth is ticked.
public class BirdMove : MonoBehaviour
{
    [SerializeField]
    private Transform platformTransform;   // the bird; leave empty to use this object
    [SerializeField]
    private Transform transformB;          // the marker where the flight ends
    [SerializeField]
    private float movementSpeed;           // units per second, for example 3
    [SerializeField]
    private bool backAndForth = false;     // ticked: turn back at B instead of disappearing

    private Vector3 posA;
    private Vector3 posB;
    private Vector3 nextPos;

    void Start()
    {
        if (platformTransform == null)
        {
            platformTransform = transform;
        }
        posA = platformTransform.position;
        posB = transformB.position;
        nextPos = posB;
    }

    void FixedUpdate()
    {
        platformTransform.position = Vector3.MoveTowards(platformTransform.position, nextPos, movementSpeed * Time.fixedDeltaTime);

        if (Vector3.Distance(platformTransform.position, nextPos) <= 0.01f)
        {
            ChangeDestination();
        }
    }

    private void ChangeDestination()
    {
        if (backAndForth)
        {
            nextPos = nextPos != posA ? posA : posB;
        }
        else
        {
            ReleasePlayer();          // never take the ninja with it
            Destroy(gameObject);
        }
    }

    // If the ninja is riding the bird, set it free.
    private void ReleasePlayer()
    {
        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player != null && player.transform.parent == platformTransform)
        {
            player.transform.SetParent(null);
        }
    }

    // The ninja lands on top of the bird: carry it along.
    void OnCollisionEnter2D(Collision2D other)
    {
        if (other.gameObject.CompareTag("Player") && other.transform.position.y > platformTransform.position.y)
        {
            other.transform.SetParent(platformTransform);
        }
    }

    void OnCollisionExit2D(Collision2D other)
    {
        if (other.gameObject.CompareTag("Player") && other.transform.parent == platformTransform)
        {
            other.transform.SetParent(null);
        }
    }
}
