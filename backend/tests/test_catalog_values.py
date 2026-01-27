def test_catalog_values(client):
    res = client.get("/catalog/values")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)

    # If catalog is empty (fresh DB), that's OK.
    # But if it has items, validate schema of the first item.
    if len(data) > 0:
        first = data[0]
        assert "label" in first
        assert ("slug" in first) or ("key" in first)
