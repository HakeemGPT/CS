using System.Collections;
using UnityEngine;

// Build step 19: put this on the enemy. It moves towards the Player
// and disappears after a number of seconds.
public class EnemyFollow : MonoBehaviour
{
    public float speed;              // units per second, for example 2
    public float lifetime = 10f;     // seconds before the enemy disappears

    private Transform target;

    void Start()
    {
        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player != null)
        {
            target = player.transform;
        }
        StartCoroutine(WaitBeforeShow());   // start the countdown once
    }

    void Update()
    {
        if (target == null)
        {
            return;
        }
        transform.position = Vector2.MoveTowards(transform.position, target.position, speed * Time.deltaTime);
    }

    // Wait, then remove the enemy.
    IEnumerator WaitBeforeShow()
    {
        yield return new WaitForSeconds(lifetime);
        Destroy(gameObject);
    }
}
